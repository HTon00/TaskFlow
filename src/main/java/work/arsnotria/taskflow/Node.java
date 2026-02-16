package work.arsnotria.taskflow;

import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonAutoDetect(getterVisibility = JsonAutoDetect.Visibility.NONE, isGetterVisibility = JsonAutoDetect.Visibility.NONE)
public class Node extends NodeBase {
	
	@JsonProperty("title")
	private String title;
	
	@JsonIgnore
	private NodeBase parent;
	
	@JsonProperty("childs")
	private List<NodeBase> childs;
	
	
	public Node(@JsonProperty("title") String title) {
		this.setTitle(title);
		this.childs = new ArrayList<>();
	}
	
	public Node(String title, NodeBase... nodes) {
		this(title);
		this.childs = new ArrayList<>();
		for(NodeBase node : nodes) {
			node.setParent(this);
			addChild(node);
		}
	}
	
	public Node(int id) {
		super(id);
		this.childs = new ArrayList<>();
	}

	public String getTitle() {
		return title;
	}

	@Override
	public boolean setTitle(String title) {
		this.title = title;
		return true;
	}

	@Override
	public boolean isRoot() {
		return parent == null;
	}

	@Override
	public boolean isLeaf() {
		return false;
	}

	@Override
	public boolean addChild(NodeBase n) {
		n.setParent(this);
		return childs.add(n);
	}

	@Override
	public List<NodeBase> getChilds() {
		return childs;
	}
	
	public NodeBase getParent() {
		return parent;
	}

	@Override
	public boolean setParent(NodeBase n) {
		parent = n;
		return true;
	}
}
