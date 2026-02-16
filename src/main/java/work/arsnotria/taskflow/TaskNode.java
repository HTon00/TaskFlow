package work.arsnotria.taskflow;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

public class TaskNode extends NodeBase {
	
	@JsonProperty("title")
	private String title;
	
	@JsonIgnore
	private NodeBase parent;
	
	public TaskNode(@JsonProperty("title") String title) {
		this.setTitle(title);
	}
	
	public TaskNode(int id) {
		super(id);
	}

	@Override
	public boolean isLeaf() {
		return true;
	}

	@Override
	public boolean isRoot() {
		return false;
	}

	@Override
	public boolean addChild(NodeBase n) {
		return false;
	}

	@Override
	public List<NodeBase> getChilds() {
		return null;
	}

	@Override
	public boolean setParent(NodeBase n) {
		parent = n;
		return true;
	}

	@Override
	public NodeBase getParent() {
		return parent;
	}

	public String getTitle() {
		return title;
	}

	public boolean setTitle(String title) {
		this.title = title;
		return true;
	}

}
