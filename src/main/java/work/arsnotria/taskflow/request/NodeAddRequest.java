package work.arsnotria.taskflow.request;

import java.util.List;
import java.util.stream.IntStream;

import com.fasterxml.jackson.annotation.JsonProperty;

import work.arsnotria.taskflow.Node;
import work.arsnotria.taskflow.NodeBase;
import work.arsnotria.taskflow.NodeIO;
import work.arsnotria.taskflow.RootNode;
import work.arsnotria.taskflow.TaskNode;

public class NodeAddRequest extends NodeEditRequest {
	
	@JsonProperty("leaf")
	private boolean isTaskNode;

	@Override
	public Object response() {
		RootNode root = NodeIO.readNode();
		System.out.println(targetNodeId);
		
		List<Integer> ids = root.stream().map(NodeBase::getNodeId).toList();
		int newid = IntStream.rangeClosed(0, root.getAllNodes().size()).filter(i -> !ids.contains(i)).findFirst().orElseThrow();

		NodeBase addnode = isTaskNode ? new TaskNode(newid) : new Node(newid);
		System.out.println(addnode);
		super.change(addnode);
		root.stream().filter(t -> t.getNodeId() == targetNodeId).forEach(t -> t.addChild(addnode));

		NodeIO.writeNode(root);
		return root;
	}

}
